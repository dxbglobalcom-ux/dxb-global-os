"""Plays a scenario on the hidden desktop: the real client, eye and hand, and the tests' fake brain.
Run it only through hidden.sh. go(label, request, batches, answers=..., approve=...) prints the run's log.
"""
import sys,time,subprocess,os,json
T="/home/dxb/DxB Global OS/tools/fast-hand"; sys.path[:0]=[T,T+"/tests"]; sys.dont_write_bytecode=True
assert os.environ.get("WAYLAND_DISPLAY")=="fh-0", "only on the hidden desktop"
from desktop import *; from names import Reader; from client import FastHand,Settings; from runlog import RunLog
from fake_brain import Brain,TOKEN
import asyncio
H=os.environ["HOME"]
Q=subprocess.DEVNULL
with Desktop(Reader(H)) as d: d.hand.clipboard.put_text("önceki"); time.sleep(.3)
keep=core.Operator(); keep.move(1700,1200); time.sleep(.5)
def go(label,request,batches,think=2.0,answers=(),approve=()):
    async def play(s):
        await s.state("active")
        for b in batches:
            await asyncio.sleep(think); seq=s.latest
            for line in b:
                c=s.command(line,seq); await s.send("computer.commands",cmds=[c]); r=await s.result(c)
                if r["ok"] is not True:
                    if r["error"]!="stale_target": await s.send("error",code="stopped",message=r["error"]); await s.state("stopped"); return
                    await s.newer(seq); break
        await s.state("done")
    peer=Brain(play).start()
    path=f"{H}/{label}.jsonl"
    if os.path.exists(path): os.unlink(path)
    def out(e):
        if e["ev"]=="question":
            print("   ASK",e["rule"],e["line"],e["why"]); a=answers[min(e["n"]-1,len(answers)-1)] if answers else None
            if a is not None:
                import threading; threading.Timer(.5,lambda: fh.answer(a)).start()
    with Desktop(Reader(H)) as d:
        print(label,"clipboard types at start",len(d.hand.clipboard._types))
        log=RunLog(path)
        fh=FastHand(url=peer.url,token=TOKEN,eye=d.eye,hand=d.hand,namer=d.namer,log=log,settings=Settings(ask_timeout_s=5),out=out,approve=frozenset(approve))
        r=fh.run(request); print(label,r)
        time.sleep(.3); d.eye.look().picture.save(f"{H}/{label}.png")
    peer.close()
    t0=None
    for l in open(path):
        e=json.loads(l); t0=t0 or e["t"]
        if e["ev"]!="frame": print("  %6.2f"%(e["t"]-t0),{k:v for k,v in e.items() if k not in("t","cmd_id")})
if __name__=="__main__":
    exec(open(sys.argv[1]).read())
