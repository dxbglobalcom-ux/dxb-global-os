"""His key, the real direct.py, the real tool and hand; the brain alone is made up. Pressed as a person presses.
presses.py KEY LAYOUT CASE[:N] ...   KEY: Pause, F9, <Control><Alt>j; single:KEY binds it alone, as before this piece"""
from bench import *
import random, shlex
TOOLDIR="/home/dxb/DxB Global OS/tools/fast-hand"; sys.path.insert(0,TOOLDIR)
import bind as binder
KEY,LAYOUT=sys.argv[1:3]; ALONE=KEY.startswith("single:"); KEY=KEY.removeprefix("single:")
HOME2=Path("/tmp/fh13/tool"); HOME2.mkdir(exist_ok=True); (HOME2/"tessdata").exists() or shutil.copytree(FH+"/tessdata",HOME2/"tessdata")
STARTS=Path("/tmp/fh13/starts.txt"); RES=KEEP/"presses.jsonl"
MODS={"<Control>":0xFFE3,"<Alt>":0xFFE9}
own=re.findall("<[^>]+>",KEY); bare=KEY.rpartition(">")[2]
SYM={"Pause":0xFF13}.get(bare) or (0xFFBD+int(bare[1:]) if bare[1:].isdigit() else ord(bare))
def his(down=.06,double=False):
    for m in own: keep._ks(MODS[m],True); time.sleep(.05)
    t=time.time(); keep._ks(SYM,True); time.sleep(down); keep._ks(SYM,False); time.sleep(.03)
    for m in reversed(own): keep._ks(MODS[m],False)
    return t
TR="İSTANBUL ŞİŞLİ ÇAĞLAYAN ĞÜZEL ÖĞÜT"
def lines(text,n): return [f"type {json.dumps(text,ensure_ascii=False)}" for _ in range(n)]
CASES={"e-mail":lines("ahmet.yilmaz@example.com ",40),"mixed":lines("Ahmet Berlin U12345678 ",40),"CAPITALS":lines("AHMET YILMAZ BERLIN ",40),
       "TURKISH":[l for w in TR.split() for l in lines(w+" ",1)]*8,"hold shift":["hold shift","wait 9000","wait 9000"],"held U":["wait 9000"]*2,"held @":["wait 9000"]*2,"held ctrl+v":["wait 9000"]*2,"a menu open":["wait 9000"]*2,"the calendar open":["wait 9000"]*2,"run dialog open":["wait 9000"]*2,"switcher up":["wait 9000"]*2,"held for 1.5 s":lines("AHMET YILMAZ BERLIN ",40),"caps lock on":lines("Ahmet Berlin U12345678 ",40),"pressed twice":lines("AHMET YILMAZ BERLIN ",40)}
OPENS={"a menu open":(SUPER,ord("s")),"the calendar open":(SUPER,ord("v")),"run dialog open":(0xFFE9,0xFFBF)}
HELD={"held U":(ord("U"),),"held @":(ord("@"),),"held ctrl+v":(0xFFE3,ord("v")),"a menu open":(),"the calendar open":(),"run dialog open":(),"switcher up":()}
def starts(): return [float(x) for x in STARTS.read_text().split()]
def tool(*a): return subprocess.run([sys.executable,"-B",TOOLDIR+"/fasthand.py",*a],env=ENV,capture_output=True,text=True)
ENV={**os.environ,"FASTHAND_HOME":str(HOME2),"TEST_PEER_HOME":str(HOME2),"FASTHAND_BRAIN_COMMAND":json.dumps(["python3",TOOLDIR+"/tests/fake_brain.py"]),"XDG_CONFIG_HOME":H+"/.config"}
def logs(): return sorted((HOME2/"logs").glob("2*.jsonl"),key=lambda p:p.stat().st_mtime)
def ends(p): return [r for r in rows(p) if r["ev"]=="end"]
def begin(case):
    """From rest or from the closing line to a run that is at work; its log."""
    before=set(logs()); his(); _,ok=until(ours_front,6)
    if not ok: return None
    time.sleep(.35); his_typing("yaz"); time.sleep(.15); keep.key("return",hold=.02)
    _,new=until(lambda:set(logs())-before,8)
    if not new: return None
    log=new.pop(); want=1 if case in HELD else 2
    until(lambda:sum(r["ev"]=="step" and r["outcome"]=="carried" for r in rows(log))>=want,12)
    return log
def one(case,n,hand):
    cdp("t.value='';__k.length=0;1"); 
    log=begin(case)
    if log is None: shot(f"nobegin-{case}-{n}"); say("   no run began",case,n); rest(); return dict(began=False)
    time.sleep(random.uniform(.15,1.1)); held=HELD.get(case,())
    for s in held: hand._ks(s,True)
    if held: time.sleep(random.uniform(.0,.1))
    if case in OPENS:
        for x in OPENS[case]: hand._ks(x,True); time.sleep(.03)
        for x in reversed(OPENS[case]): hand._ks(x,False)
        time.sleep(1); n<1 and shot("open-"+case.replace(" ","-"))
    if case=="switcher up": hand._ks(0xFFE9,True); time.sleep(.05); hand._ks(0xFF09,True); hand._ks(0xFF09,False); time.sleep(.6)
    if case=="caps lock on": keep._ks(0xFFE5,True); keep._ks(0xFFE5,False); time.sleep(.2)
    if ends(log): return dict(began=False,early=ends(log)[0]["outcome"])
    s0=len(starts()); t=his(1.5 if case=="held for 1.5 s" else .06)
    if case=="pressed twice": time.sleep(.12); his()
    if case in OPENS: keep._ks(ESC,True); keep._ks(ESC,False); time.sleep(.3); keep._ks(ESC,True); keep._ks(ESC,False)
    if case=="switcher up": keep._ks(ESC,True); keep._ks(ESC,False); hand._ks(0xFFE9,False)
    if case=="caps lock on": keep._ks(0xFFE5,True); keep._ks(0xFFE5,False)
    time.sleep(.02)
    for s in reversed(held): hand._ks(s,False)
    at,l=until(line_up,4); time.sleep(.6); e=ends(log); k=json.loads(cdp("JSON.stringify(window.__k)")); v=cdp("t.value")
    r=dict(began=True,stopped=bool(e and e[0]["outcome"] in ("stopped","yielded")),outcome=e and e[0]["outcome"],starts=len(starts())-s0,box_opened=bool(ours_front()),to_line=l and round(at-t,2),
           to_end=e and round(e[0]["t"]-t,2),after=[(round(a-t,3),b) for a,b in k if a>t+.005 and b not in("Pause","F9","Control","Alt","Shift","AltGraph")],title=cdp("document.title"),carried=e and e[0]["carried"])
    if not r["stopped"]:
        shot(f"lost-{case}-{n}"); tool("stop"); until(line_up,8)
    return r
def main_():
    global W
    (Path("/tmp/fh13/box.env")).write_text("".join(f"export {k}={shlex.quote(ENV[k])}\n" for k in ("FASTHAND_HOME","TEST_PEER_HOME","FASTHAND_BRAIN_COMMAND","XDG_CONFIG_HOME","DISPLAY","XAUTHORITY")))
    STARTS.touch(); gset("org.gnome.desktop.input-sources","sources",f"[('xkb','{LAYOUT}')]")
    if ALONE: binder.with_all_modifiers=lambda key:[key]
    say("bound",KEY,"alone" if ALONE else "","left alone:",binder.bind(KEY,"/tmp/fh13/t/direct.sh")); time.sleep(2)
    dc.end_browsers(); chrome("/tmp/fh13/t/sayfa.html"); hand=core.Operator()
    for c in sys.argv[3:]:
        case,_,n=c.partition(":"); n=int(n or 1); tool("down"); (HOME2/"script.json").write_text(json.dumps({"script":[["click 500 400",*CASES[case]]]*4,"delay":0}))
        got=[]
        for i in range(n):
            r=one(case,i,hand); got.append(r)
            with open(RES,"a") as f: f.write(json.dumps(dict(at=time.strftime("%F %T"),key=KEY,alone=ALONE,layout=LAYOUT,case=case,n=i,**r),ensure_ascii=False)+"\n")
        ok=[r for r in got if r.get("began")]; a=[len(r["after"]) for r in ok]
        say(f"{KEY}{' alone' if ALONE else ''} {LAYOUT} {case:11} stopped {sum(r['stopped'] for r in ok)}/{len(ok)} (not begun {n-len(ok)}) | starts {sorted({r['starts'] for r in ok})} | a box opened {sum(r['box_opened'] for r in ok)} | to the end {max((r['to_end'] or 0) for r in ok) if ok else None} s at most | keys after it: most {max(a,default=None)}, latest {max((x[0] for r in ok for x in r['after']),default=None)}")
        rest()
    tool("down"); hand.stop(); dc.end_browsers(); binder.unbind()
scene(main_)
