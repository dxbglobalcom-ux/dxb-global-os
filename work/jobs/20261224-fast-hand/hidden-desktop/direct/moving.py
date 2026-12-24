"""Tonight's two runs again, on the hidden desktop, with a fake brain that thinks as long as the real one did.
  walled.sh run <base> python3 -B moving.py <scene ...>"""
import asyncio, json, os, sys, threading, time, pickle
J="/home/dxb/DxB Global OS/work/jobs/20261224-fast-hand/hidden-desktop"; sys.path[:0]=["/tmp/fhd-work"]
from rehearse import *   # keep, key, click, start, quiet_desktop, Desktop, Reader, H
from windows import Windows
W="/tmp/fhd-work"; OUT=os.environ.get("OUT",W+"/pics")
CH=("google-chrome","--ozone-platform=wayland","--no-first-run","--no-default-browser-check","--disable-gpu","--password-store=basic","--disable-features=Translate")
LEFT,RIGHT=0xFF51,0xFF53
mine=[]
def end_mine():
    """Only browsers started with a profile in this desktop's own home."""
    for _ in range(3):
        for d in Path("/proc").iterdir():
            try:
                if f"--user-data-dir={H}/".encode() in (d/"cmdline").read_bytes(): os.kill(int(d.name),signal.SIGKILL)
            except (OSError,ValueError): pass
        time.sleep(.4)
    mine.clear(); quiet_desktop()
def page(name,profile,wait=4): mine.append(start(*CH,f"--user-data-dir={H}/{profile}",f"--app=file://{W}/pages/{name}.html",wait=wait))
def beside(target,other):
    end_mine(); page(other,"chrome2",5); key(SUPER,RIGHT); time.sleep(1); page(target,"chrome",5); key(SUPER,LEFT); time.sleep(1.5)
def alone(target):
    end_mine(); page(target,"chrome",5); time.sleep(1)
def play(label,request,batches,think=3.5,approve=("return","unnamed"),before=None,**settings):
    """Each batch is planned on the newest frame, and comes `think` seconds after it, as the real one's did."""
    looks=[]
    async def script(session):
        await session.state("active")
        for n,batch in enumerate(batches):
            await asyncio.sleep(.3); seq=session.latest; await asyncio.sleep(think)
            for line in batch:
                command=session.command(line,seq); await session.send("computer.commands",cmds=[command])
                result=await session.result(command)
                if result["ok"] is not True:
                    if result["error"]!="stale_target":
                        await session.send("error",code="stopped",message=result["error"]); await session.state("stopped"); return
                    await session.newer(seq); break
        await session.state("done")
    async def rest(session): await session.state("active"); await session.state("done")
    peer,path=Brain(script,rest,rest).start(),f"{H}/{label}.jsonl"
    if os.path.exists(path): os.unlink(path)
    with Desktop(Reader(H)) as desktop:
        eye=desktop.eye; real=eye.look
        def look():
            l=real()
            if not looks or looks[-1].picture is not l.picture: looks.append(l)
            return l
        eye.look=look
        hand=FastHand(url=peer.url,token=TOKEN,eye=eye,hand=desktop.hand,namer=desktop.namer,search=desktop.search,front=desktop.front,
                      log=RunLog(path),approve=frozenset(approve),settings=Settings(**{"ask_timeout_s":5,**settings}))
        if before: before(desktop,hand)
        result=hand.run(request); time.sleep(.3); real().picture.save(f"{OUT}/{label}.png")
    peer.close(); rows=[json.loads(r) for r in open(path)]
    print("==",label,result.outcome,result.message,flush=True)
    for r in rows:
        if r["ev"] in("step","scene","question","error","input","parked","resumed"):
            print(f"  {r['m']-rows[0]['m']:6.2f}",{k:v for k,v in r.items() if k not in("t","m","cmd_id","run")},flush=True)
    return rows,looks
def where(text_page="target"):
    with Desktop(Reader(H)) as d: time.sleep(.5); d.eye.look().picture.save(f"{OUT}/where-{text_page}.png"); return d.eye.look()

def small(looks):
    out=[]
    for l in looks:
        g=l.picture.convert("L"); out.append((l.t,l.picture.size,g.resize((172,72),4),g.reduce(4),l.front,l.place,l.title,l.overview))
    return out
def keep_looks(name,res): pickle.dump(res,open(f"{W}/{name}.pkl","wb"))
