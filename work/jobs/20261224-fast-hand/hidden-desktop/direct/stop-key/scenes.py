"""The scenes with the real brain, through the real box, his key being Pause as bind.py binds it. scenes3.py u:1 form:1 save:1 two:1"""
import bench, sys
sys.path.insert(0,"/home/dxb/DxB Global OS/tools/fast-hand")
import bind as binder
def press(down=.06):
    t=bench.time.time(); bench.keep._ks(0xFF13,True); bench.time.sleep(down); bench.keep._ks(0xFF13,False); return t
old=bench.bind
def bind():
    d=old(); command=bench.subprocess.run(["gsettings","get",f"{bench.KEYS}.custom-keybinding:{bench.SLOT}","command"],capture_output=True,text=True).stdout.strip().strip("'")
    bench.gset(bench.KEYS,"custom-keybindings","[]"); bench.say("bound Pause; left alone:",binder.bind("Pause",command)); bench.time.sleep(2); return d
bench.press,bench.bind=press,bind
import scenes; from scenes import *    # those of together-3
scenes.press=press
def on_the_U():
    """Until the page hears a capital U go down: when that was."""
    async def go_():
        async with websockets.connect(bench._tabs(21391)[0]["webSocketDebuggerUrl"],max_size=None,proxy=None) as w:
            await w.send(json.dumps({"id":1,"method":"Runtime.evaluate","params":{"expression":"new Promise(r=>addEventListener('keydown',e=>{if(e.key=='U')r(Date.now()/1000)},true))","awaitPromise":True,"returnByValue":True}}))
            m=json.loads(await asyncio.wait_for(w.recv(),70)); return m["result"]["result"]["value"]
    return asyncio.run(go_())
def u(n):
    dc.end_browsers(); chrome("bilet"); t={}
    def during(enter):
        t["U"]=on_the_U(); t["p"]=press(); _,l=until(line_up,10); t["l"]=time.time()
    r=go(f"stop-on-U-{n}",dc.FORM,during=during); v=values(); k=json.loads(cdp("JSON.stringify(window.__k)")); time.sleep(4); w=values()
    note(f"stop-on-U-{n}",**sums(r),key_after_U=round(t["p"]-t["U"],3),key_to_line=round(t["l"]-t["p"],2),after_key=[(round(a-t["p"],3),b) for a,b in k if a>t["p"]][:15],fields=v,unchanged_4s=v==w)
scenes.u=u
if __name__=="__main__": bench.scene(scenes.all_)
